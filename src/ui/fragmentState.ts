import { type Fragment } from "../core";

const selected = new Set<string>();
const listeners = new Set<() => void>();
let editing: { id: string; draft: string } | null = null;
let hovered: string | null = null;

const announce = (): void => {
  for (const listener of listeners) listener();
};

export const isSelected = (id: string): boolean => selected.has(id);

export const selectedIds = (): string[] => [...selected];

export function watchSelection(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleSelected(id: string): void {
  if (!selected.delete(id)) selected.add(id);
  announce();
}

export const draftOf = (id: string): string | null => (editing?.id === id ? editing.draft : null);

export function startEditing(id: string, draft: string): void {
  editing = { id, draft };
  announce();
}

export function setDraft(draft: string): void {
  if (!editing) return;
  editing = { ...editing, draft };
  announce();
}

export function stopEditing(): void {
  if (!editing) return;
  editing = null;
  announce();
}

export const isHovered = (id: string): boolean => hovered === id;

export function setHovered(id: string | null): void {
  if (hovered === id) return;
  hovered = id;
  announce();
}

export function keepSelectionWithin(fragments: Fragment[]): void {
  const existing = new Set(fragments.map((f) => f.id));
  for (const id of selected) if (!existing.has(id)) selected.delete(id);
  if (hovered !== null && !existing.has(hovered)) hovered = null;
}

export function clearSelection(): void {
  if (!selected.size) return;
  selected.clear();
  announce();
}
