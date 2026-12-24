import { useEffect, useState } from "react";

import {
  emptyPlayedSummary,
  filterSavedEntries,
  type PlayedSummary,
  type SavedEntry,
  sortSavedEntries,
} from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { loadPlayedSummaries, loadSavedList } from "@/storage";
import { useDrawerStore } from "@/store";

import { SavedCard } from "./elements/SavedCard";
import { SavedFilter } from "./elements/SavedFilter";
import { TagFilter } from "./elements/TagFilter";
import { DRAWER_LIST_ID } from "./helpers";

import "./SavedTab.css";

interface Library {
  entries: SavedEntry[];
  played: Record<string, PlayedSummary>;
}

async function loadLibrary(): Promise<Library> {
  const entries = await loadSavedList();
  return { entries, played: await loadPlayedSummaries(entries.map((e) => e.videoId)) };
}

export function SavedTab() {
  const t = useTranslation();
  const open = useDrawerStore((s) => s.open);
  const query = useDrawerStore((s) => s.query);
  const sort = useDrawerStore((s) => s.sort);
  const tags = useDrawerStore((s) => s.tags);
  const revision = usePlayerStore((s) => s.savedRevision);
  const [library, setLibrary] = useState<Library | null>(null);
  useEffect(() => {
    if (!open) return;
    let current = true;
    void loadLibrary().then((loaded) => {
      if (current) setLibrary(loaded);
    });
    return () => {
      current = false;
    };
  }, [open, revision]);
  const drop = (videoId: string): void => {
    setLibrary(
      (before) =>
        before && { ...before, entries: before.entries.filter((e) => e.videoId !== videoId) },
    );
  };
  const shown = library ? filterSavedEntries(library.entries, query, tags) : [];
  return (
    <>
      <SavedFilter />
      <TagFilter />
      <ul id={DRAWER_LIST_ID}>
        {library && !shown.length ? (
          <li className="ytloop-empty">
            {library.entries.length ? t.drawer.noMatches : t.drawer.empty}
          </li>
        ) : null}
        {library
          ? sortSavedEntries(shown, sort, library.played).map((entry) => (
              <SavedCard
                key={entry.videoId}
                entry={entry}
                played={library.played[entry.videoId] ?? emptyPlayedSummary()}
                onRemoved={drop}
              />
            ))
          : null}
      </ul>
    </>
  );
}
