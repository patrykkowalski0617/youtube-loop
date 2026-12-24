import { hasTagName } from "../core";
import { t } from "../i18n";
import { playerState } from "../player";
import { drawerState, keepFilterTagsWithin, toggleFilterTag } from "../store";

import { el } from "./dom";
import { toggleTagChip } from "./tagChip";

export function renderTagFilter(row: HTMLElement, onChange: () => void): void {
  row.innerHTML = "";
  const { tags } = playerState();
  keepFilterTagsWithin(tags);
  if (!tags.length) {
    row.appendChild(el("span", "ytloop-tag-empty", t.tags.none));
    return;
  }
  const toggle = (name: string): void => {
    toggleFilterTag(name);
    onChange();
  };
  const selected = drawerState().tags;
  for (const tag of tags)
    row.appendChild(toggleTagChip(tag, hasTagName(selected, tag.name), toggle));
}
