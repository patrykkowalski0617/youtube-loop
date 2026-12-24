import { createStore } from "zustand/vanilla";

import {
  CHART_DAYS,
  DEFAULT_SAVED_SORT,
  hasTagName,
  keptTagNames,
  type SavedSort,
  type Tag,
  withoutTagName,
  withTagName,
} from "../core";

export type TabId = "saved" | "stats" | "settings";

export type StatsScope = "video" | "all";

interface DrawerState {
  open: boolean;
  tab: TabId;
  query: string;
  sort: SavedSort;
  tags: string[];
  scope: StatsScope;
  range: number;
}

const initialDrawer = (): DrawerState => ({
  open: false,
  tab: "saved",
  query: "",
  sort: DEFAULT_SAVED_SORT,
  tags: [],
  scope: "video",
  range: CHART_DAYS,
});

const drawer = createStore<DrawerState>()(initialDrawer);

export const drawerState = (): DrawerState => drawer.getState();

export function updateDrawer(patch: Partial<DrawerState>): void {
  drawer.setState(patch);
}

export function toggleFilterTag(name: string): void {
  const { tags } = drawerState();
  drawer.setState({
    tags: hasTagName(tags, name) ? withoutTagName(tags, name) : withTagName(tags, name),
  });
}

export function keepFilterTagsWithin(known: Tag[]): void {
  const { tags } = drawerState();
  const kept = keptTagNames(tags, known);
  if (kept !== tags) drawer.setState({ tags: kept });
}

/** @internal */
export function resetDrawer(): void {
  drawer.setState(initialDrawer());
}
