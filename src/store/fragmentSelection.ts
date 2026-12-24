import { createStore } from "zustand/vanilla";

import { type Fragment } from "../core";

interface Draft {
  id: string;
  draft: string;
}

interface FragmentSelection {
  selected: string[];
  editing: Draft | null;
  hovered: string | null;
}

const selection = createStore<FragmentSelection>()(() => ({
  selected: [],
  editing: null,
  hovered: null,
}));

const current = (): FragmentSelection => selection.getState();

export const isSelected = (id: string): boolean => current().selected.includes(id);

export const selectedIds = (): string[] => current().selected;

export function watchSelection(listener: () => void): () => void {
  return selection.subscribe(() => {
    listener();
  });
}

export function toggleSelected(id: string): void {
  const { selected } = current();
  selection.setState({
    selected: selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id],
  });
}

export const draftOf = (id: string): string | null => {
  const { editing } = current();
  return editing?.id === id ? editing.draft : null;
};

export function startEditing(id: string, draft: string): void {
  selection.setState({ editing: { id, draft } });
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
