import {
  emptyPlayedSummary,
  filterSavedEntries,
  isSavedSort,
  type SavedSort,
  sortSavedEntries,
} from "../core";
import { t } from "../i18n";
import { loadPlayedSummaries, loadSavedList } from "../storage";
import { clearPendingRemovals, drawerState, resetDrawer, updateDrawer } from "../store";

import { DRAWER_LIST_ID, DRAWER_SEARCH_ID, DRAWER_SORT_ID, DRAWER_TAGS_ID, el } from "./dom";
import { renderTagFilter } from "./drawerTags";
import { shieldKeys } from "./keyShield";
import { savedCard } from "./savedCard";

const sortLabels = (): Record<SavedSort, string> => ({
  saved: t.drawer.sortSaved,
  played: t.drawer.sortPlayed,
  lastPlayed: t.drawer.sortLastPlayed,
  title: t.drawer.sortTitle,
});

const FILTER_CLASS = "ytloop-drawer-filter";
const SORT_CLASS = "ytloop-drawer-sort";

let unshieldSearch: (() => void) | null = null;

/** @internal */
export async function renderSavedList(): Promise<void> {
  const list = await loadSavedList();
  const ul = document.getElementById(DRAWER_LIST_ID);
  if (!ul) return;
  const filter = document.getElementById(DRAWER_TAGS_ID);
  if (filter) renderTagFilter(filter, () => void renderSavedList());
  const { query, sort, tags } = drawerState();
  const shown = filterSavedEntries(list, query, tags);
  ul.innerHTML = "";
  if (!shown.length) {
    ul.appendChild(el("li", "ytloop-empty", list.length ? t.drawer.noMatches : t.drawer.empty));
    return;
  }
  const played = await loadPlayedSummaries(shown.map((e) => e.videoId));
  ul.innerHTML = "";
  for (const e of sortSavedEntries(shown, sort, played))
    ul.appendChild(savedCard(e, played[e.videoId] ?? emptyPlayedSummary()));
}

function searchField(): HTMLInputElement {
  const search = el("input", "ytloop-drawer-search");
  search.id = DRAWER_SEARCH_ID;
  search.type = "search";
  search.placeholder = t.drawer.searchPlaceholder;
  search.value = drawerState().query;
  unshieldSearch?.();
  unshieldSearch = shieldKeys(search);
  search.addEventListener("input", () => {
    updateDrawer({ query: search.value });
    void renderSavedList();
  });
  return search;
}

function sortField(): HTMLElement {
  const box = el("div", SORT_CLASS);
  const select = el("select");
  select.id = DRAWER_SORT_ID;
  select.title = t.drawer.sortBy;
  select.setAttribute("aria-label", t.drawer.sortBy);
  for (const [value, label] of Object.entries(sortLabels())) {
    const option = el("option", undefined, label);
    option.value = value;
    option.selected = value === drawerState().sort;
    select.appendChild(option);
  }
  select.addEventListener("change", () => {
    if (isSavedSort(select.value)) updateDrawer({ sort: select.value });
    void renderSavedList();
  });
  box.append(select);
  return box;
}

export async function renderSavedTab(body: HTMLElement): Promise<void> {
  if (!document.getElementById(DRAWER_LIST_ID)) {
    const tagFilter = el("div", "ytloop-tag-filter");
    tagFilter.id = DRAWER_TAGS_ID;
    const list = el("ul");
    list.id = DRAWER_LIST_ID;
    body.innerHTML = "";
    const filter = el("div", FILTER_CLASS);
    filter.append(searchField(), sortField());
    body.append(filter, tagFilter, list);
  }
  await renderSavedList();
}

/** @internal */
export function resetSavedTab(): void {
  resetDrawer();
  clearPendingRemovals();
  unshieldSearch?.();
  unshieldSearch = null;
}
