import { type LoopedGroup } from "@/core";
import { type Dictionary } from "@/i18n";

export function rightClickTitle(t: Dictionary, group: LoopedGroup, id: string): string | null {
  if (group.anchorId === null) return t.fragments.selectOnBar;
  if (group.anchorId !== id) return t.fragments.selectUpToOnBar;
  return group.ids.length ? t.fragments.selectOnlyOnBar : null;
}
