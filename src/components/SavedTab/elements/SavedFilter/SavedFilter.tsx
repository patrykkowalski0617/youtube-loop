import { useRef } from "react";

import { isSavedSort, type SavedSort } from "@/core";
import { useKeyShield, useTranslation } from "@/hooks";
import { updateDrawer, useDrawerStore } from "@/store";
import { DRAWER_SEARCH_ID, DRAWER_SORT_ID } from "../../helpers";

const SORTS: SavedSort[] = ["saved", "played", "lastPlayed", "title"];

export function SavedFilter() {
  const t = useTranslation();
  const query = useDrawerStore((s) => s.query);
  const sort = useDrawerStore((s) => s.sort);
  const searchRef = useRef<HTMLInputElement>(null);
  useKeyShield(searchRef);
  const labels: Record<SavedSort, string> = {
    saved: t.drawer.sortSaved,
    played: t.drawer.sortPlayed,
    lastPlayed: t.drawer.sortLastPlayed,
    title: t.drawer.sortTitle,
  };
  return (
    <div className="ytloop-drawer-filter">
      <input
        ref={searchRef}
        id={DRAWER_SEARCH_ID}
        className="ytloop-drawer-search"
        type="search"
        placeholder={t.drawer.searchPlaceholder}
        value={query}
        onChange={(e) => {
          updateDrawer({ query: e.target.value });
        }}
      />
      <div className="ytloop-drawer-sort">
        <select
          id={DRAWER_SORT_ID}
          title={t.drawer.sortBy}
          aria-label={t.drawer.sortBy}
          value={sort}
          onChange={(e) => {
            if (isSavedSort(e.target.value)) updateDrawer({ sort: e.target.value });
          }}
        >
          {SORTS.map((value) => (
            <option key={value} value={value}>
              {labels[value]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
