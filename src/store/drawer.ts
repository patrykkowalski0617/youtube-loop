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

export interface DrawerState {
  open: boolean;
  visited: boolean;
  tab: TabId;
  query: string;
  sort: SavedSort;
  tags: string[];
  scope: StatsScope;
  range: number;
}

const initialDrawer = (): DrawerState => ({
  open: false,
  visited: false,
  tab: "saved",
  query: "",
  sort: DEFAULT_SAVED_SORT,
  tags: [],
  scope: "video",
  range: CHART_DAYS,
});

export const drawerStore = createStore<DrawerState>()(initialDrawer);

export const drawerState = (): DrawerState => drawerStore.getState();

export function updateDrawer(patch: Partial<DrawerState>): void {
  drawerStore.setState(patch);
}

export function setDrawerOpen(open: boolean): void {
  drawerStore.setState((s) => ({ open, visited: s.visited || open }));
}

export function toggleDrawerTab(tab: TabId): void {
  const { open, tab: shown } = drawerState();
  updateDrawer({ tab });
  setDrawerOpen(!open || shown !== tab);
}

export function toggleFilterTag(name: string): void {
  const { tags } = drawerState();
  drawerStore.setState({
    tags: hasTagName(tags, name) ? withoutTagName(tags, name) : withTagName(tags, name),
  });
}

export function keepFilterTagsWithin(known: Tag[]): void {
  const { tags } = drawerState();
  const kept = keptTagNames(tags, known);
  if (kept !== tags) drawerStore.setState({ tags: kept });
}

/** @internal */
export function resetDrawer(): void {
  drawerStore.setState(initialDrawer());
}
